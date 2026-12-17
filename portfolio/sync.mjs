import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { discover } from "./discover.mjs";

const owner = "thechenyuzhang";
const ownerId = 22360911;
const guideId = 969802809;
const root = "https://github.com/" + owner + "/";
const cases = root + "CharlieChenyuZhang/tree/main/cases/";
const categories = {
  research: "Research", agents: "AI & Agents", education: "Education",
  products: "Products", creative: "Creative Computing", engineering: "Engineering",
};
const namePattern = /^(?!\.{1,2}$)[a-zA-Z0-9_.-]{1,100}$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const marker = (side) => "<!-- project-catalog:" + side + " -->";

async function github(path) {
  const headers = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
  const response = await fetch("https://api.github.com" + path, {
    headers, redirect: "error", signal: AbortSignal.timeout(20000),
  });
  // A newly created repository can have a default branch but no commits yet.
  if (response.status === 409 && path.includes("/git/trees/")) return { tree: [] };
  if (!response.ok) throw Error("GitHub returned " + response.status + " for " + path);
  return response.json();
}

function owned(repo) {
  return repo.owner?.id === ownerId && repo.owner?.login === owner &&
    repo.private === false && repo.visibility === "public" && repo.disabled === false &&
    Number.isSafeInteger(repo.id) && namePattern.test(repo.name);
}

export async function inventory(api = github) {
  const rows = [];
  for (let page = 1; ; page++) {
    const batch = await api("/users/" + owner + "/repos?type=owner&sort=created&direction=asc&per_page=100&page=" + page);
    if (!Array.isArray(batch)) throw Error("Invalid repository list");
    rows.push(...batch.filter(owned));
    if (batch.length < 100) break;
  }
  if (!rows.some(r => r.id === guideId) || new Set(rows.map(r => r.id)).size !== rows.length) {
    throw Error("Incomplete or inconsistent GitHub listing");
  }
  return rows;
}

// Read file metadata only. Never fetch or execute a candidate's code.
export function hasContent({tree, truncated}) {
  if (!Array.isArray(tree)) throw Error("Invalid file listing");
  const found = tree.some(file => {
    if (file.type !== "blob" || !file.size || /(^|\/)\./.test(file.path)) return false;
    const name = file.path.split("/").at(-1);
    if (/^(?:licen[sc]e|copying|changelog|contributing|code_of_conduct|security|authors|notice)(?:\..*)?$/i.test(name)) return false;
    if (/^readme(?:\..*)?$/i.test(name)) return file.size >= 1200;
    return !/^(?:package-lock\.json|yarn\.lock|pnpm-lock\.yaml|thumbs\.db)$/i.test(name);
  });
  if (!found && truncated) throw Error("Incomplete Git tree");
  return found;
}

export async function build(config, rows, api = github, now = new Date()) {
  const excluded = new Set([...config.excludeIds, guideId]);
  const publicRepos = rows.filter(r => owned(r) && !excluded.has(r.id) && !r.topics?.includes("portfolio-hide"));
  const byId = new Map(publicRepos.map(r => [r.id, r]));
  const known = new Set();
  const curated = [];
  for (const {links, ...card} of config.projects) {
    const parts = [];
    for (const part of links) {
      if (part.case) {
        if (!slugPattern.test(part.case)) throw Error("Invalid case");
        parts.push({label: part.label || "Case study", href: cases + part.case});
      } else {
        if (!Number.isSafeInteger(part.id) || known.has(part.id)) throw Error("Invalid curated repository ID");
        known.add(part.id);
        const repo = byId.get(part.id);
        if (repo) parts.push({label: part.label || "GitHub", href: root + repo.name});
      }
    }
    if (parts.length) curated.push({...card, links: parts});
  }
  const candidates = [];
  for (const repo of publicRepos) {
    if (known.has(repo.id) || repo.fork || repo.archived || !repo.default_branch) continue;
    const branch = encodeURIComponent(repo.default_branch);
    const tree = await api("/repos/" + owner + "/" + repo.name + "/git/trees/" + branch + "?recursive=1");
    if (hasContent(tree)) candidates.push({...repo, hasContent: true});
  }
  const projects = discover(curated, candidates);
  projects.sort((a,b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "en"));
  validate(projects);
  return {version: 1, verified: now.toISOString().slice(0, 7), projects};
}

export function validate(projects) {
  const slugs = new Set(), paths = new Set();
  if (!projects.length) throw Error("Empty project catalog");
  for (const p of projects) {
    if (!slugPattern.test(p.slug) || slugs.has(p.slug) || p.slug.length > 100 ||
        !Object.hasOwn(categories, p.category) || typeof p.archive !== "boolean" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(p.date) || new Date(p.date).toISOString().slice(0,10) !== p.date ||
        !p.links?.length) throw Error("Invalid project " + p.slug);
    slugs.add(p.slug);
    for (const [text,limit] of [[p.title,100],[p.description,180],...p.links.map(l=>[l.label,100])]) {
      if (typeof text !== "string" || !text.trim() || text.length > limit || /[\p{Cc}\p{Cf}]/u.test(text)) throw Error("Invalid text in " + p.slug);
    }
    for (const {href} of p.links) {
      const valid = href.startsWith(cases) ? slugPattern.test(href.slice(cases.length))
        : href.startsWith(root) && namePattern.test(href.slice(root.length));
      const key = href.toLowerCase();
      if (!valid || paths.has(key)) throw Error("Invalid or duplicate link in " + p.slug);
      paths.add(key);
    }
  }
}

const escape = text => text.replaceAll("&", "&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
  .replace(/[\\\x60*_[\]~|]/g, "\\$&");
const date = new Intl.DateTimeFormat("en-US", {month:"short", year:"numeric", timeZone:"UTC"});
function renderLink(title, href) {
  return href.startsWith(cases) ? "[" + escape(title) + "][case-" + href.slice(cases.length) + "]"
    : "[" + escape(title) + "](" + href + ")";
}
function row({title, description, links, date: month}) {
  const single = links.length === 1;
  const heading = single ? renderLink(title,links[0].href) : escape(title);
  const note = single && links[0].href.startsWith(cases) ? " · Case study" : "";
  const parts = single ? "" : "<br>\n  " + links.map(l => renderLink(l.label,l.href)).join(" · ");
  return "- **" + heading + "** · " + date.format(new Date(month)) + note + "<br>\n  " + escape(description) + parts;
}
const fold = (label, body) => "<details>\n<summary>" + label + "</summary>\n\n" + body + "\n\n</details>";

export function render(readme, {projects}) {
  const [before, rest, extra] = readme.split(marker("start"));
  const tail = rest?.split(marker("end"));
  if (extra !== undefined || before.includes(marker("end")) || tail?.length !== 2) throw Error("Check README markers");
  const blocks = ["## Projects", "[Search all " + projects.length +
    " projects](https://www.chenyuzhang.com/#projects) · [Nine illustrated case studies](#nine-illustrated-case-studies)"];
  for (const [id, title] of Object.entries(categories)) {
    const list = projects.filter(p => p.category === id);
    if (!list.length) continue;
    const rows = list.filter(p => !p.archive).map(row);
    const earlier = list.filter(p => p.archive);
    if (earlier.length) {
      rows.push((rows.length ? "\n" : "") + fold("Earlier work &amp; experiments · " + earlier.length, earlier.map(row).join("\n")));
    }
    blocks.push(fold("<strong>" + escape(title) + "</strong> · " + list.length + (list.length === 1 ? " project" : " projects"), rows.join("\n")));
  }
  return before + marker("start") + "\n" + blocks.join("\n\n") + "\n" + marker("end") + tail[1];
}

async function main() {
  const path = name => new URL("../" + name, import.meta.url);
  const config = JSON.parse(await readFile(path("portfolio/curated.json"),"utf8"));
  const readme = await readFile(path("README.md"),"utf8");
  const rows = await inventory();
  // An API that returns just the installation repository is not a public inventory.
  // Stop before replacing a published collection with a partial response.
  const previous = JSON.parse(await readFile(path("catalog.json"), "utf8"));
  const existing = previous.projects.flatMap(p => p.links).filter(l => !l.href.startsWith(cases));
  if (rows.length < existing.length * 0.8) throw Error("Incomplete public inventory. Check the account before publishing.");
  const catalog = await build(config, rows);
  for (const p of catalog.projects) {
    for (const {href} of p.links.filter(l => l.href.startsWith(cases))) {
      const key = href.slice(cases.length);
      if (!readme.includes("[case-" + key + "]: " + href + "\n")) throw Error("Unresolved case " + key);
      await readFile(path("cases/" + key + "/README.md"));
    }
  }
  const next = render(readme, catalog);
  await writeFile(path("catalog.json"), JSON.stringify(catalog,null,2) + "\n");
  await writeFile(path("README.md"), next);
  console.log("Verified " + catalog.projects.length + " projects, " + catalog.projects.flatMap(p => p.links).length + " links.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
