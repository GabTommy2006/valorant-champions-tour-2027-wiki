import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = process.cwd();
const PLAYERS_DIR = path.join(ROOT, "public", "assets", "players");
const PHOTOS_JSON = path.join(ROOT, "src", "data", "playerPhotos.json");

const require = createRequire(path.join(ROOT, "data", "bg-tool", "package.json"));
const { removeBackground } = require("@imgly/background-removal-node");

const PUBLIC_PATH = `file:///${path
  .join(ROOT, "data", "bg-tool", "node_modules", "@imgly", "background-removal-node", "dist")
  .replace(/\\/g, "/")}/`;

const photoMap = JSON.parse(fs.readFileSync(PHOTOS_JSON, "utf8"));
const entries = Object.entries(photoMap);

let converted = 0;
let failed = 0;

for (let i = 0; i < entries.length; i++) {
  const [playerId, relPath] = entries[i];
  if (relPath.toLowerCase().endsWith(".png")) continue;

  const srcPath = path.join(ROOT, "public", relPath.replace(/^\//, ""));
  if (!fs.existsSync(srcPath)) continue;

  const outFile = `${playerId}.png`;
  const outPath = path.join(PLAYERS_DIR, outFile);

  if (fs.existsSync(outPath)) {
    photoMap[playerId] = `/assets/players/${outFile}`;
    fs.unlinkSync(srcPath);
    continue;
  }

  try {
    const fileUrl = `file:///${srcPath.replace(/\\/g, "/")}`;
    const blob = await removeBackground(fileUrl, {
      publicPath: PUBLIC_PATH,
      model: "small",
      output: { format: "image/png" },
    });
    const arrayBuffer = await blob.arrayBuffer();
    fs.writeFileSync(outPath, Buffer.from(arrayBuffer));
    fs.unlinkSync(srcPath);
    photoMap[playerId] = `/assets/players/${outFile}`;
    converted++;

    if (converted % 10 === 0) {
      fs.writeFileSync(PHOTOS_JSON, JSON.stringify(photoMap, null, 2), "utf8");
      console.log(`Progress: ${converted} converted (${i + 1}/${entries.length})`);
    }
  } catch (err) {
    failed++;
    console.error(`Failed ${playerId}:`, err?.message ?? err);
    if (failed >= 3 && converted === 0) {
      console.error("Aborting early due to repeated startup failures.");
      process.exit(1);
    }
  }
}

fs.writeFileSync(PHOTOS_JSON, JSON.stringify(photoMap, null, 2), "utf8");
console.log(`Done! Converted: ${converted}, Failed: ${failed}`);
