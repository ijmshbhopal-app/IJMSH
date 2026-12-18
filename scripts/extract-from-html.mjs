import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const ROOT = process.cwd();
const DEFAULT_HTML = path.join(ROOT, "scripts", "reference", "IJMSH_Journal_Website.html");
const inputPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_HTML;

if (!fs.existsSync(inputPath)) {
  console.error(`Reference HTML not found at: ${inputPath}`);
  process.exit(1);
}

const html = fs.readFileSync(inputPath, "utf8");
const $ = cheerio.load(html);

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/['’‘“”"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

function splitKeywords(raw) {
  if (!raw) return [];
  const cleaned = raw.replace(/^(Keywords:|मुख्य शब्द:)\s*/i, "").trim();
  const sep = cleaned.includes(";") ? ";" : ",";
  return cleaned
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);
}

const articles = [];

$("#issue article.card").each((idx, el) => {
  const card = $(el);
  const catText = card.find(".meta .cat").text().trim();
  const catParts = catText.split("·").map((s) => s.trim());
  const category = catParts[0] || card.attr("data-cat") || "Multidisciplinary";
  const discipline = catParts[1] || category;

  const pgText = card.find(".meta .pg").text().trim();
  const numMatch = pgText.match(/No\.\s*(\d+)/i);
  const pgMatch = pgText.match(/pp\.\s*([^\s]+)/i);
  const number = numMatch ? Number(numMatch[1]) : idx + 1;
  const pages = pgMatch ? pgMatch[1].trim() : "";

  const title = card.find("h3").first().text().trim();
  const originalTitle = card.find("p.orig").first().text().trim() || undefined;
  const authorsText = card.find("p.au").first().text().trim();
  const authors = authorsText
    .split(/,\s*|\s+and\s+/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const affEl = card.find("p.aff").first().clone();
  const supervisor = affEl.find("span").text().replace(/^Supervisor:\s*/i, "").trim() || undefined;
  affEl.find("span").remove();
  const affiliation = affEl.text().trim();

  const abstract = card.find("details:not(.full) > p.abs").first().text().trim();
  const kwRaw = card.find("details:not(.full) > p.kw").first().text().trim();
  const keywords = splitKeywords(kwRaw);

  const abstractHindi = card.find("details.hi > p.abs").first().text().trim() || undefined;
  const kwHindiRaw = card.find("details.hi > p.kw").first().text().trim();
  const keywordsHindi = kwHindiRaw ? splitKeywords(kwHindiRaw) : undefined;

  const langText = card.find("p.lang").first().text().trim();
  const [languageRaw, typeRaw] = langText.split("·").map((s) => s.trim());
  const language = languageRaw === "Hindi" ? "Hindi" : "English";
  const type = typeRaw || "Research Article";

  const bodyHtml = (card.find("details.full .body").html()?.trim() || "").replace(/>\s+</g, "><");
  const slug = `${number}-${slugify(title)}`;

  articles.push({
    id: `vol-1-issue-1-art-${number}`,
    number,
    slug,
    category,
    discipline,
    pages,
    title,
    ...(originalTitle ? { originalTitle } : {}),
    authors,
    affiliation,
    ...(supervisor ? { supervisor } : {}),
    language,
    type,
    abstract,
    ...(abstractHindi ? { abstractHindi } : {}),
    keywords,
    ...(keywordsHindi && keywordsHindi.length > 0 ? { keywordsHindi } : {}),
    bodyHtml,
  });
});

const issueData = {
  meta: {
    id: "vol-1-issue-1",
    slug: "vol-1-issue-1",
    title: "Volume 1, Issue 1 – August 2026",
    volume: 1,
    issue: 1,
    dateLabel: "August 2026",
    publishedDate: "2026-08-01",
    subtitle: "Inaugural issue. Eighteen articles across science and humanities, pp. 1–102.",
    pageRange: "1–102",
    articleCount: articles.length,
  },
  articles,
};

// Editorial board extraction
const eicEl = $("#board .eic");
const eicName = eicEl.find("b").text().trim();
const eicRest = eicEl.text().replace(eicName, "").trim();
const [eicRole, eicLocation] = eicRest.split("·").map((s) => s.trim());

const members = [];
$("#board .bg .bm").each((_, el) => {
  const name = $(el).find("b").text().trim();
  const spans = $(el).find("span");
  const discipline = $(spans[0]).text().trim();
  const institution = $(spans[1]).text().trim();
  if (name) {
    members.push({ name, discipline, institution });
  }
});

const boardData = {
  editorInChief: {
    name: eicName,
    role: eicRole || "Editor-in-Chief",
    location: eicLocation || "Bhopal, Madhya Pradesh",
  },
  members,
};

// Search index
const searchIndex = articles.map((a) => ({
  id: a.id,
  number: a.number,
  slug: a.slug,
  title: a.title,
  ...(a.originalTitle ? { originalTitle: a.originalTitle } : {}),
  authors: a.authors,
  category: a.category,
  discipline: a.discipline,
  language: a.language,
  pages: a.pages,
  keywords: [...a.keywords, ...(a.keywordsHindi || [])],
  abstractExcerpt: a.abstract.slice(0, 240),
}));

fs.mkdirSync(path.join(ROOT, "content", "issues"), { recursive: true });
fs.mkdirSync(path.join(ROOT, "public"), { recursive: true });

fs.writeFileSync(
  path.join(ROOT, "content", "issues", "vol-1-issue-1.json"),
  JSON.stringify(issueData),
  "utf8"
);
fs.writeFileSync(
  path.join(ROOT, "content", "editorial-board.json"),
  JSON.stringify(boardData),
  "utf8"
);
fs.writeFileSync(
  path.join(ROOT, "public", "search-index.json"),
  JSON.stringify(searchIndex),
  "utf8"
);

console.log(
  `Extracted ${articles.length} articles and ${members.length} editorial board members successfully.`
);
