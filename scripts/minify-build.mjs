import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "out");

if (!fs.existsSync(OUT_DIR)) {
  console.warn("Output directory ./out not found; skipping post-build minification.");
  process.exit(0);
}

function walkFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(full));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

function minifyHtml(html) {
  // Preserve <script>, <style>, <pre>, <code>, and <textarea> blocks untouched
  const preserved = [];
  const tokenPrefix = "__IJMSH_PRESERVE_";
  const masked = html.replace(
    /<(script|style|pre|code|textarea)\b[^>]*>[\s\S]*?<\/\1>/gi,
    (match) => {
      const idx = preserved.length;
      preserved.push(match);
      return `${tokenPrefix}${idx}__`;
    }
  );

  const compacted = masked
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();

  return compacted.replace(
    new RegExp(`${tokenPrefix}(\\d+)__`, "g"),
    (_, i) => preserved[Number(i)] || ""
  );
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s*([{}:;,>~+])\s*/g, "$1")
    .replace(/;}/g, "}")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function minifySvg(svg) {
  return svg
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();
}

let savedBytes = 0;
let processedCount = 0;

for (const filePath of walkFiles(OUT_DIR)) {
  const ext = path.extname(filePath).toLowerCase();
  if (![".html", ".json", ".css", ".svg"].includes(ext)) continue;

  const original = fs.readFileSync(filePath, "utf8");
  let minified = original;

  try {
    if (ext === ".json") {
      minified = JSON.stringify(JSON.parse(original));
    } else if (ext === ".html") {
      minified = minifyHtml(original);
    } else if (ext === ".css") {
      minified = minifyCss(original);
    } else if (ext === ".svg") {
      minified = minifySvg(original);
    }
  } catch {
    continue;
  }

  if (minified.length < original.length) {
    fs.writeFileSync(filePath, minified, "utf8");
    savedBytes += Buffer.byteLength(original, "utf8") - Buffer.byteLength(minified, "utf8");
    processedCount += 1;
  }
}

console.log(
  `Post-build minification complete: compacted ${processedCount} files in ./out (saved ${(
    savedBytes / 1024
  ).toFixed(1)} KB).`
);
