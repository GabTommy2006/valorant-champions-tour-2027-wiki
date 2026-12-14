import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = process.cwd();
const ROSTERS_FILE = path.join(ROOT, "src/data/rosters2027.json");
const PHOTOS_JSON = path.join(ROOT, "src/data/playerPhotos.json");
const OUT_DIR = path.join(ROOT, "public/assets/players");

const rosters = JSON.parse(fs.readFileSync(ROSTERS_FILE, "utf8"));
const photoMap = JSON.parse(fs.readFileSync(PHOTOS_JSON, "utf8"));

const missing = rosters.players.filter((p) => !photoMap[p.id]);
console.log(`Players missing photos: ${missing.length}/${rosters.players.length}`);
if (missing.length === 0) process.exit(0);

const VLR_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};
const LP_HEADERS = {
  "User-Agent": "VCT2027Wiki/1.0 (community fan wiki; contact: local)",
  "Accept-Encoding": "gzip",
};

let fromVlr = 0;
let fromLp = 0;
const stillMissing = [];

// Step 1: Search VLR.gg for each missing player
for (const p of missing) {
  let got = false;
  try {
    const sRes = await fetch(
      `https://www.vlr.gg/search/?q=${encodeURIComponent(p.ign)}&type=players`,
      { headers: VLR_HEADERS }
    );
    if (sRes.ok) {
      const html = await sRes.text();
      // Find first /player/<id>/<slug> match
      const m = html.match(/href="(\/player\/\d+\/[^"]+)"/i);
      if (m) {
        const pRes = await fetch(`https://www.vlr.gg${m[1]}`, { headers: VLR_HEADERS });
        if (pRes.ok) {
          const pHtml = await pRes.text();
          const av = pHtml.match(/class="wf-avatar mod-player"[\s\S]*?<img[^>]+src="([^"]+)"/i);
          const src = av?.[1];
          if (src && !src.includes("sil.png") && !src.includes("/img/base/")) {
            const imgUrl = src.startsWith("//") ? `https:${src}` : src.startsWith("/") ? `https://www.vlr.gg${src}` : src;
            const ir = await fetch(imgUrl, { headers: VLR_HEADERS });
            if (ir.ok) {
              const buf = Buffer.from(await ir.arrayBuffer());
              if (buf.length > 2000) {
                fs.writeFileSync(path.join(OUT_DIR, `${p.id}.png`), buf);
                photoMap[p.id] = `/assets/players/${p.id}.png`;
                fromVlr++;
                got = true;
                console.log(`[VLR] ${p.ign} -> ${p.id}.png`);
              }
            }
          }
        }
      }
    }
  } catch {}
  if (!got) stillMissing.push(p);
}

// Step 2: For any still missing, try Liquipedia + background removal
if (stillMissing.length > 0) {
  const lpRes = await fetch(
    `https://liquipedia.net/valorant/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(
      stillMissing.map((p) => p.ign).join("|")
    )}`,
    { headers: LP_HEADERS }
  );
  if (lpRes.ok) {
    const lpJson = await lpRes.json();
    const redirectMap = new Map();
    for (const r of lpJson.query?.redirects ?? []) {
      redirectMap.set(r.to.toLowerCase(), r.from.toLowerCase());
    }
    const pToFile = new Map();
    for (const page of Object.values(lpJson.query?.pages ?? {})) {
      if (page.missing !== undefined) continue;
      const wt = page.revisions?.[0]?.slots?.main?.["*"] ?? "";
      const imgMatch = wt.match(/^\|\s*image\s*=\s*(.+)$/im)?.[1]?.trim();
      const file = (imgMatch || "").replace(/<!--[\s\S]*?-->/g, "").replace(/^File:/i, "").trim();
      if (!file || file.startsWith("|") || file.includes("=")) continue;
      const tLower = String(page.title ?? "").toLowerCase();
      const fromLower = redirectMap.get(tLower);
      const pl = stillMissing.find(
        (x) => x.ign.toLowerCase() === tLower || (fromLower && x.ign.toLowerCase() === fromLower)
      );
      if (pl) pToFile.set(pl.id, file);
    }

    if (pToFile.size > 0) {
      const iRes = await fetch(
        `https://liquipedia.net/valorant/api.php?action=query&prop=imageinfo&iiprop=url&iiurlwidth=400&format=json&titles=${encodeURIComponent(
          [...pToFile.values()].map((f) => `File:${f}`).join("|")
        )}`,
        { headers: LP_HEADERS }
      );
      if (iRes.ok) {
        const iJson = await iRes.json();
        const fileToUrl = new Map();
        for (const page of Object.values(iJson.query?.pages ?? {})) {
          const u = page.imageinfo?.[0]?.thumburl || page.imageinfo?.[0]?.url;
          const t = String(page.title ?? "").replace(/^File:/i, "");
          if (u && t) {
            fileToUrl.set(t.toLowerCase(), u);
            fileToUrl.set(t.replace(/\s+/g, "_").toLowerCase(), u);
          }
        }

        const require = createRequire(path.join(ROOT, "data/bg-tool/package.json"));
        const { removeBackground } = require("@imgly/background-removal-node");
        const PUBLIC_PATH = `file:///${path
          .join(ROOT, "data/bg-tool/node_modules/@imgly/background-removal-node/dist")
          .replace(/\\/g, "/")}/`;

        for (const [pid, file] of pToFile.entries()) {
          const u = fileToUrl.get(file.toLowerCase()) ?? fileToUrl.get(file.replace(/_/g, " ").toLowerCase());
          if (!u) continue;
          try {
            const r = await fetch(u, { headers: LP_HEADERS });
            if (!r.ok) continue;
            const tmpPath = path.join(OUT_DIR, `${pid}_tmp.jpg`);
            fs.writeFileSync(tmpPath, Buffer.from(await r.arrayBuffer()));
            const blob = await removeBackground(`file:///${tmpPath.replace(/\\/g, "/")}`, {
              publicPath: PUBLIC_PATH,
              model: "small",
              output: { format: "image/png" },
            });
            fs.writeFileSync(path.join(OUT_DIR, `${pid}.png`), Buffer.from(await blob.arrayBuffer()));
            fs.unlinkSync(tmpPath);
            photoMap[pid] = `/assets/players/${pid}.png`;
            fromLp++;
            console.log(`[LP+BG] ${pid} -> ${pid}.png`);
          } catch {}
        }
      }
    }
  }
}

fs.writeFileSync(PHOTOS_JSON, JSON.stringify(photoMap, null, 2), "utf8");
const remaining = rosters.players.filter((p) => !photoMap[p.id]).map((p) => p.ign);
console.log(`Done! Added from VLR: ${fromVlr}, from Liquipedia+BG: ${fromLp}. Remaining without photo (${remaining.length}): ${remaining.join(", ")}`);
