import test from "node:test";
import assert from "node:assert/strict";
import {discover} from "./discover.mjs";

const root = "https://github.com/thechenyuzhang/";
const curated = [{
  slug: "reading", title: "Reading Together", description: "Compare collaborative reading exercises.",
  date: "2025-03-01", category: "education", archive: false,
  links: [{label: "Classroom", href: root + "ReadingRoom-web"}],
}];

function repo(name, props = {}) {
  return {name, owner: {login: "thechenyuzhang"}, private: false, fork: false, hasContent: true,
    created_at: "2026-10-10T12:00:00Z", size: 3, language: "Python", description: null, topics: [], ...props};
}

test("only owned, public, non-fork projects with actual content are eligible", () => {
  for (const props of [
    {private: true}, {private: undefined}, {fork: true}, {disabled: true}, {archived: true},
    {owner: {login: "someoneelse"}}, {owner: null}, {visibility: "internal"},
    {hasContent: false}, {hasContent: undefined}, {topics: ["portfolio-hide"]},
    {name: "bad/path"}, {name: "../secret"}, {name: "thechenyuzhang"},
    {name: "CharlieChenyuZhang"}, {name: ".github"}, {name: "---"}, {created_at: "bad"},
  ]) assert.deepEqual(discover(curated, [repo("demo-project", props)]), curated);
  assert.equal(discover([], [repo("small", {size: 0})]).length, 1);
});

test("category priority is explicit topic, regular tags, name, description and language", () => {
  for (const [name, props, category] of [
    ["ai-lab", {topics: ["portfolio-research"]}, "research"],
    ["benchmark", {topics: ["multi-agent"]}, "agents"],
    ["OpenTutor", {description: "A dashboard for testing predictions"}, "education"],
    ["winter", {description: "A WebGL winter garden"}, "creative"],
    ["travel-planner", {}, "products"],
    ["compilers", {}, "engineering"],
    ["weather", {language: "Jupyter Notebook"}, "research"],
    ["paper-analysis", {}, "research"],
    ["agentic-review", {}, "agents"],
  ]) assert.equal(discover([], [repo(name, props)])[0].category, category);
});

test("curated titles, dates, links and labels survive new components and duplicate discoveries", () => {
  const original = structuredClone(curated);
  const rows = [repo("readingroom-WEB"), repo("ReadingRoom-api"), repo("ReadingRoom-API"),
    repo("reader-ios", {topics: ["portfolio-group-reading"]})];
  const result = discover(curated, rows);
  assert.deepEqual(curated, original);
  assert.equal(result.length, 1);
  assert.deepEqual(result[0].links, [
    ...curated[0].links,
    {label: "API", href: root + "ReadingRoom-API"},
    {label: "iOS", href: root + "reader-ios"},
  ]);
  assert.deepEqual(result, discover(curated, rows.reverse()));
  assert.deepEqual(discover(curated, []), curated);
});

test("specific stems combine, related words and ambiguous stems stay separate", () => {
  const rows = ["maple-api","maple-frontend","maple","maple-labs","maple-v2","app-web","app-client"].map(n=>repo(n));
  const projects = discover([], rows);
  assert.equal(projects.length, 5);
  assert.deepEqual(projects.find(p=>p.slug==="maple").links.map(l=>l.label), ["Project","API","Frontend"]);
  assert.deepEqual(projects, discover([], rows.reverse()));
  const ambiguous = [...curated, {...curated[0], slug:"other", links:[{href:root+"readingroom-api",label:"Another"}]}];
  assert.equal(discover(ambiguous,[repo("readingroom-ios")]).length,3);
});

test("one-off component, paired components, explicit groups and archive topic", () => {
  assert.equal(discover([], [repo("rocket-api")])[0].slug, "rocket-api");
  const [pair] = discover([], [repo("rocket-api"),repo("rocket_client")]);
  assert.equal(pair.slug, "rocket");
  assert.deepEqual(pair.links.map(l=>l.label), ["API","Client"]);
  const projects = discover([], [repo("orbit", {topics:["portfolio-group-lunar","portfolio-archive","portfolio-education"]}),
    repo("moon", {topics:["portfolio-group-lunar"]})]);
  assert.equal(projects.length,1);
  assert.equal(projects[0].archive,true);
  assert.equal(projects[0].slug,"lunar");
  assert.equal(projects[0].category,"education");
  assert.equal(new Set(projects[0].links.map(l=>l.label)).size,2);
});

test("plain, bounded descriptions and canonical owner links only", () => {
  const plain = "A walking tour of our campus.";
  const [project]=discover([], [repo("Campus_AI", {description: plain, html_url: "https://other.invalid"})]);
  assert.equal(project.description, plain);
  assert.equal(project.date, "2026-10-10");
  assert.equal(project.title, "Campus AI");
  assert.equal(project.links[0].href,root+"Campus_AI");
  for (const description of [
    "<script>bad</script>", "Send me a note at email@example.invalid",
    "Visit example.invalid", "Visit https://example.invalid/", "Call 212-555-0123",
    "Contact @other-handle", "API token is a secret", "R".repeat(50),
    "First line\n# New section", "[my project](./another)", "A word ".repeat(30),
  ]) assert.notEqual(discover([], [repo("demo", {description})])[0].description,description);
});

test("normalized slug collisions stay independent and fit the catalog contract", () => {
  const rows = ["alpha.beta", "alpha_beta", "alpha-beta", "a".repeat(98)+"_x","a".repeat(98)+"-x"].map(n=>repo(n));
  const result = discover([], rows);
  assert.equal(new Set(result.map(p=>p.slug)).size,5);
  for (const p of result) {
    assert.match(p.slug,/^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(p.slug.length<=100 && p.title.length<=100 && p.description.length<=180);
  }
});
