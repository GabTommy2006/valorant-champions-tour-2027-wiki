import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "data", "rosters_xlsx_unpacked", "xl");

// 1. Parse sharedStrings.xml
const ssXml = fs.readFileSync(path.join(dir, "sharedStrings.xml"), "utf8");
const sharedStrings = [];
for (const m of ssXml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
  const texts = [...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) =>
    t[1]
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
  );
  sharedStrings.push(texts.join(""));
}

// 2. Parse styles.xml (fills + cellXfs)
const stylesXml = fs.readFileSync(path.join(dir, "styles.xml"), "utf8");
const fillsBlock = stylesXml.match(/<fills[^>]*>([\s\S]*?)<\/fills>/)?.[1] ?? "";
const fills = [...fillsBlock.matchAll(/<fill>([\s\S]*?)<\/fill>/g)].map((m) => {
  const rgb = m[1].match(/fgColor[^>]*rgb="([^"]+)"/)?.[1] ?? null;
  return rgb;
});

const xfsBlock = stylesXml.match(/<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/)?.[1] ?? "";
const cellXfs = [...xfsBlock.matchAll(/<xf\b([^>]*)\/?>/g)].map((m) => {
  const fillId = Number(m[1].match(/fillId="(\d+)"/)?.[1] ?? 0);
  return fills[fillId] ?? null;
});

// 3. Parse sheet1.xml
const sheetXml = fs.readFileSync(path.join(dir, "worksheets", "sheet1.xml"), "utf8");
const rows = [];
for (const rMatch of sheetXml.matchAll(/<row\b[^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
  const rowNum = Number(rMatch[1]);
  const cells = [];
  for (const cMatch of rMatch[2].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/g)) {
    const attrs = cMatch[1];
    const body = cMatch[2];
    const ref = attrs.match(/r="([A-Z]+)\d+"/)?.[1] ?? "";
    const type = attrs.match(/t="([^"]+)"/)?.[1] ?? "";
    const styleIdx = Number(attrs.match(/s="(\d+)"/)?.[1] ?? 0);
    const rgb = cellXfs[styleIdx] ?? null;

    let val = "";
    const vMatch = body.match(/<v>([\s\S]*?)<\/v>/);
    if (vMatch) {
      val = type === "s" ? sharedStrings[Number(vMatch[1])] ?? "" : vMatch[1];
    } else {
      const isMatch = body.match(/<t[^>]*>([\s\S]*?)<\/t>/);
      if (isMatch) val = isMatch[1];
    }
    if (val.trim()) {
      cells.push({ col: ref, val: val.trim(), rgb });
    }
  }
  if (cells.length > 0) {
    rows.push({ rowNum, cells });
  }
}

// Print unique RGB colors found
const colorSet = new Set();
rows.forEach((r) => r.cells.forEach((c) => { if (c.rgb) colorSet.add(c.rgb); }));
console.log("Unique fill RGBs:", [...colorSet]);
console.log("Total non-empty rows:", rows.length);
for (const r of rows) {
  console.log(
    `R${String(r.rowNum).padStart(2, "0")}: ` +
      r.cells.map((c) => `${c.col}=${c.val}${c.rgb ? `[${c.rgb}]` : ""}`).join(" | ")
  );
}
