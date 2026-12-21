// Tiny static site generator: content/*.md -> HTML. Only dependency: marked.
// Usage: node build.mjs            (published pages only)
//        node build.mjs --drafts   (also build pages marked "draft: true")
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync, existsSync } from "node:fs";
import { join, basename } from "node:path";
import { marked } from "marked";

const site = JSON.parse(readFileSync("site.json", "utf8"));
const email = site.email ?? "maxinmwaura@gmail.com";
// Base path: "" serves at the domain root. Set SITE_BASE=/max to build for a /max/ subpath.
const base = (process.env.SITE_BASE ?? site.base).replace(/\/$/, "");
const out = base ? join(site.outDir, base) : site.outDir;
const withDrafts = process.argv.includes("--drafts");
const layout = readFileSync("templates/layout.html", "utf8");

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function parse(file) {
  const raw = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const data = {};
  let body = raw;
  if (m) {
    body = m[2];
    for (const line of m[1].split("\n")) {
      const i = line.indexOf(":");
      if (i < 1) continue;
      let v = line.slice(i + 1).trim();
      if (v === "true") v = true;
      else if (v === "false") v = false;
      data[line.slice(0, i).trim()] = v;
    }
  }
  return { data, body, slug: basename(file, ".md") };
}

function load(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parse(join(dir, f)))
    .filter((p) => withDrafts || !p.data.draft);
}

const byDateDesc = (a, b) => String(b.data.date || "").localeCompare(String(a.data.date || ""));
const byOrder = (a, b) => (Number(a.data.order) || 99) - (Number(b.data.order) || 99);

function render(title, description, content, path) {
  return layout
    .replaceAll("{{title}}", esc(title))
    .replaceAll("{{description}}", esc(description))
    .replaceAll("{{base}}", base)
    .replaceAll("{{content}}", content);
}

function write(path, html) {
  const dir = join(out, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}

const url = (section, slug) => `${base}/${section}/${slug}/`;
const link = (p, section) => (p.data.url ? esc(p.data.url) : url(section, p.slug));

// ---- load content
const projects = load("content/projects").sort(byOrder);
const writing = load("content/writing").sort(byDateDesc);
const ramblings = load("content/ramblings").sort(byDateDesc);
const jobs = load("content/experience").sort((a, b) => String(b.data.start).localeCompare(String(a.data.start)));
const awards = load("content/recognition").sort(byDateDesc);
const about = parse("content/about.md");
const now = parse("content/now.md");

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
if (existsSync("static")) cpSync("static", out, { recursive: true });

// ---- detail pages
function detailPage(section, label, p) {
  const meta = [p.data.date, p.data.period, p.data.stack].filter(Boolean).map(esc).join(" · ");
  const html = `<p><a href="${base}/">← ${esc(site.name)}</a></p>
<h1>${esc(p.data.title)}</h1>
${meta ? `<p class="meta">${meta}</p>` : ""}
<hr>
${marked.parse(p.body)}
<hr>
<p class="small"><a href="${base}/">← Back to ${label}</a></p>`;
  write(`${section}/${p.slug}`, render(`${p.data.title} – ${site.name}`, p.data.summary || "", html));
}
for (const p of projects) if (!p.data.url) detailPage("projects", "all projects", p);
for (const p of writing) detailPage("writing", "all writing", p);
for (const p of ramblings) detailPage("ramblings", "all ramblings", p);

// ---- home
const dated = (p, section) => `<li><span class="meta">${esc(p.data.date)}</span> – <a href="${link(p, section)}">${esc(p.data.title)}</a>${p.data.summary ? `<br><span class="meta">${esc(p.data.summary)}</span>` : ""}</li>`;
const section = (heading, inner, intro = "") => (inner ? `<h2>${heading}</h2>\n${intro}${inner}\n` : "");

const major = projects.filter((p) => p.data.tier === "major");
const short = projects.filter((p) => p.data.tier === "short");
const majorHtml = major.map((p) => `<p><b><a href="${link(p, "projects")}">${esc(p.data.title)}</a></b> <span class="meta">(${esc(p.data.period)})</span><br>${esc(p.data.summary)}</p>`).join("\n");
const shortHtml = short.length ? `<ul>\n${short.map((p) => `<li><a href="${link(p, "projects")}">${esc(p.data.title)}</a> – ${esc(p.data.summary)}</li>`).join("\n")}\n</ul>` : "";
const list = (items, s) => (items.length ? `<ul class="plain">\n${items.map((p) => dated(p, s)).join("\n")}\n</ul>` : "");

const jobsHtml = jobs.map((j) => `<p><b>${esc(j.data.title)}</b>, ${esc(j.data.company)} <span class="meta">(${esc(j.data.period)})</span></p>\n${marked.parse(j.body)}`).join("\n");

function picture(p) {
  if (!p.data.image) return "";
  if (!existsSync(join("static/images", p.data.image))) throw new Error(`${p.slug}.md: static/images/${p.data.image} not found`);
  return `<p><img src="${base}/images/${encodeURIComponent(p.data.image)}" alt="${esc(p.data.alt || p.data.title)}" loading="lazy"></p>\n`;
}
const awardsHtml = awards.map((a) => `<p><b>${esc(a.data.title)}</b> <span class="meta">(${esc(a.data.period)})</span></p>\n${marked.parse(a.body)}${picture(a)}`).join("\n");

const home = `<h1>${esc(site.name)}</h1>
<p class="meta">${esc(site.tagline)}</p>
<p>${site.links.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join(" · ")}</p>
<hr>
${marked.parse(about.body)}
${section("Experience", jobsHtml)}
${section("Recognition", awardsHtml)}
${section("Projects", majorHtml + (shortHtml ? `\n<p class="meta">Smaller projects</p>\n${shortHtml}` : ""))}
${section("Ramblings", list(ramblings, "ramblings"), `<p class="meta">Shorter, informal notes.</p>\n`)}
${section("Writing", list(writing, "writing"), `<p class="meta">Longer technical write-ups.</p>\n`)}
<h2>What I’m doing now</h2>
${marked.parse(now.body)}
<p class="meta">Updated ${esc(now.data.date)}</p>
<hr>
<p class="small">Plain HTML, no tracking. email me at <a href="mailto:${esc(email)}">${esc(email)}</a> <a href="${esc(site.sourceUrl)}">Source</a></p>`;
write("", render(site.name, site.tagline, home));

console.log(`Built ${projects.length + writing.length + ramblings.length + 1} pages into ${out}${withDrafts ? " (with drafts)" : ""}`);
