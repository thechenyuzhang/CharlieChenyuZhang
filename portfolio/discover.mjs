const owner = "thechenyuzhang";
const root = "https://github.com/" + owner + "/";
const categories = [
  ["research", /\b(research|studies|study|benchmarks?|datasets?|ablation|replication|reproducibility|evaluation|experiments?|papers?|analysis)\b/],
  ["education", /\b(education|edtech|teaching|courses?|tutorials?|workshops?|classroom|homework|assignment|curriculum|tutor(ing)?|lessons?|students?|quiz)\b/],
  ["creative", /\b(creative|art|music|games?|animation|illustration|visualization|blender|web ?gl|three ?js|p5 ?js|shaders?|3d)\b/],
  ["agents", /\b(agents?|agentic|assistants?|copilot|chatbot|ai|llms?|gpt|rag|mcp|openai|langchain|transformers?|machine learning)\b/],
  ["products", /\b(products?|apps?|mobile|ios|android|platform|dashboard|website|planner|store|marketplace|booking|social|portfolio)\b/],
  ["engineering", /\b(api|sdk|cli|backend|frontend|server|library|database|graphql|infra|devops|compiler|framework|tools?)\b/],
];
const slugify = name => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;

function category(parts) {
  const {repo} = parts[0];
  const topics = parts.flatMap(p => p.repo.topics);
  const override = categories.find(([key]) => topics.includes("portfolio-" + key));
  if (override) return override[0];
  const tags = topics.filter(t => !t.startsWith("portfolio-")).join(" ");
  for (const text of [tags, repo.name, repo.description]) {
    if (!text) continue;
    const words = text.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().replace(/[^a-z0-9]+/g, " ");
    const match = categories.find(([, pattern]) => pattern.test(words));
    if (match) return match[0];
  }
  if (["Jupyter Notebook", "R"].includes(repo.language)) return "research";
  if (["Swift", "Kotlin"].includes(repo.language)) return "products";
  if (["GLSL", "Processing"].includes(repo.language)) return "creative";
  return "engineering";
}

function title(name) {
  return name.split(/[_.-]+/).filter(Boolean).map(word =>
    /^(ai|api|cli|css|gpt|html|llm|ml|mcp|nlp|rag|sdk|ui|ux)$/i.test(word)
      ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1)
  ).join(" ");
}

// Descriptions are public metadata, but they can still contain links, contact
// details or markup. Never copy READMEs or substitute an external homepage.
function summary(repo) {
  const text = (repo.description ?? "").trim();
  if (text.length >= 12 && text.length <= 180 &&
      /^[\p{L}\p{M}\p{N} ,.'’“”!?()-]+$/u.test(text) &&
      !/\.\S|\d{5}|\d(?:[ ()-]*\d){6}|[a-z0-9-]{27}|\b(secret|pass(word|phrase)?|credentials?|tokens?|keys?|email|phone|contact|address|bearer|sk-|gh[oprsu]-)\b/i.test(text)) {
    return text;
  }
  const language = /^(JavaScript|TypeScript|Python|Go|Ruby|Java|Kotlin|Swift|Rust|C|C\+\+|R|HTML|CSS|Dart|Scala|PHP)$/.test(repo.language) ? repo.language : "";
  return language ? "Browse the " + language + " source and the project history on GitHub."
    : "Browse the project files and development history on GitHub.";
}

const roles = {
  frontend: "Frontend", backend: "Backend", api: "API", client: "Client", server: "Server",
  web: "Web", mobile: "Mobile", ios: "iOS", android: "Android", docs: "Documentation", sdk: "SDK",
};

function part(name) {
  const match = /^(.+)[._-]([a-z]+)$/i.exec(name);
  const role = match?.[2].toLowerCase();
  // Only exact names with a conventional, separated component suffix qualify.
  if (!Object.hasOwn(roles, role) || slugify(match[1]).length < 3 ||
      /^(app|test|demo|example|sample|new|my|project|website|portfolio)$/i.test(match[1])) {
    return {base: name};
  }
  return {base: match[1], role: roles[role]};
}

function eligible(r) {
  return r.owner?.login?.toLowerCase() === owner && r.private === false && r.fork === false &&
    (!r.visibility || r.visibility === "public") && !r.disabled && !r.archived &&
    r.hasContent === true && !r.topics.includes("portfolio-hide") &&
    typeof r.name === "string" && /^[a-z0-9_-][a-z0-9_.-]{0,99}$/i.test(r.name) && slugify(r.name) &&
    !/^(thechenyuzhang|CharlieChenyuZhang)$/i.test(r.name) &&
    /^\d{4}-\d\d-\d\d/.test(r.created_at) && Number.isFinite(Date.parse(r.created_at));
}

function addLinks(project, parts) {
  const labels = new Set(project.links.map(l => l.label.toLowerCase()));
  for (const {repo, role} of parts) {
    let label = role || (project.links.length ? title(repo.name) : "Project");
    if (labels.has(label.toLowerCase())) label = repo.name;
    labels.add(label.toLowerCase());
    project.links.push({label, href: root + repo.name});
  }
}

// Regenerate from the curated baseline every time. Renames, removed topics
// and newly private repositories must not leave stale auto-discovered links.
export function discover(curated, repos) {
  const projects = structuredClone(curated);
  const bySlug = new Map(projects.map(p => [p.slug, p]));
  const aliases = new Map();
  const seen = new Set();
  for (const p of projects) {
    for (const {href} of p.links) {
      const name = href.slice(root.length).toLowerCase();
      if (name.includes("/")) continue; // Case studies live inside the guide.
      seen.add(name);
      for (const key of [name, part(name).base]) {
        aliases.set(key, aliases.has(key) && aliases.get(key) !== p ? null : p);
      }
    }
  }

  const buckets = new Map();
  const candidates = repos.map(r => ({...r, topics: r.topics ?? []})).filter(eligible)
    .sort((a, b) => compare(a.name, b.name));
  for (const repo of candidates) {
    const name = repo.name.toLowerCase();
    if (seen.has(name)) continue;
    seen.add(name);
    const group = repo.topics.filter(t => t.length <= 116 && /^portfolio-group-[a-z0-9]+(-[a-z0-9]+)*$/.test(t))
      .sort()[0]?.slice("portfolio-group-".length);
    const {base, role} = part(repo.name);
    const key = base.toLowerCase();
    const target = group ? bySlug.get(group) : aliases.get(key);
    // An explicit topic can override a conflicting inferred family.
    const bucket = target || group || key;
    if (!buckets.has(bucket)) buckets.set(bucket, []);
    buckets.get(bucket).push({repo, group, role, base});
  }

  for (const [key, parts] of buckets) {
    // Prefer the base repository's metadata over its individual components.
    parts.sort((a, b) => Number(Boolean(a.role)) - Number(Boolean(b.role)) ||
      compare(a.repo.created_at, b.repo.created_at) || compare(a.repo.name, b.repo.name));
    if (typeof key === "object") {
      addLinks(key, parts);
      continue;
    }
    const {repo, base} = parts[0];
    const group = parts.find(p => p.group)?.group;
    const name = group && slugify(base) !== group ? group : (group || parts.length > 1 ? base : repo.name);
    const stem = slugify(name).slice(0, 100).replace(/-$/, "");
    let slug = stem;
    for (let n = 2; bySlug.has(slug); n++) {
      slug = stem.slice(0, 99 - String(n).length).replace(/-$/, "") + "-" + n;
    }
    const project = {
      slug, title: title(name), description: summary(repo), category: category(parts),
      date: repo.created_at.slice(0, 10), archive: parts.some(p => p.repo.topics.includes("portfolio-archive")),
      links: [],
    };
    addLinks(project, parts);
    projects.push(project);
    bySlug.set(slug, project);
  }
  return projects;
}
