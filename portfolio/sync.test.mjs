import assert from "node:assert/strict";
import {test} from "node:test";
import {readFile} from "node:fs/promises";
import {build, inventory, hasContent, render, validate} from "./sync.mjs";

const guide = 969802809;
const date = new Date("2025-04-05T10:00:00Z");
const repo = (id,name,options={}) => ({
  name,id,owner:{login:"thechenyuzhang",id:22360911}, default_branch:"main",
  private:false, visibility:"public", disabled:false, archived:false, fork:false, created_at:date.toISOString(), ...options,
});
const config = {excludeIds:[12],projects:[{
  slug:"atlas", title:"Atlas", category:"research", archive:false, date:"2017-03-21",
  description:"How did two editions change?",links:[{repo:"atlas",id:1}]
}]};
const metadata = {tree:[{path:"src/app.ts",size:201,type:"blob"}]};
const api = async () => metadata;
const template = "Profile\n<!-- project-catalog:start -->\nOld\n<!-- project-catalog:end -->\nStudies";

test("paginated public inventory rejects foreign, private, duplicate and incomplete results", async () => {
  const first=Array.from({length:100},(_,i)=>repo(i+1,"r-"+i));
  const later=[repo(103,"foreign",{owner:{login:"someone",id:2}}),repo(104,"hidden",{private:true}),repo(guide,"guide")];
  const rows=await inventory(async path=>path.endsWith("page=1")?first:later);
  assert.equal(rows.length,101);
  await assert.rejects(inventory(async ()=>[repo(guide,"guide"),repo(guide,"guide")]));
  await assert.rejects(inventory(async ()=>[repo(20,"random")]));
  await assert.rejects(inventory(async path=>path.endsWith("page=1")?first:Promise.reject(new Error("Network"))));
});

test("ignore placeholders and distinguish incomplete responses from empty listings",()=>{
  const files=(...paths)=>({tree:paths.map(path=>({path,type:"blob",size:83}))});
  assert.equal(hasContent(files("LICENSE","README.md",".gitignore",".github/workflows/deploy.yml")),false);
  assert.equal(hasContent(files("report.pdf")),true);
  assert.equal(hasContent({tree:[{type:"blob",path:"README.md",size:1800}]}),true);
  assert.equal(hasContent(files()),false);
  assert.throws(()=>hasContent({tree:[],truncated:true}));
});

test("retained IDs follow a rename, excluded IDs stay hidden and only new public candidates require tree lookups",async()=>{
  const rows=[
    repo(guide,"guide"), repo(1,"AtlasRenamed",{fork:true}), repo(12,"new-name"),
    repo(2,"new-api"),repo(3,"old",{archived:true}),repo(4,"copy",{fork:true}),
    repo(5,"not-ready",{topics:["portfolio-hide"]}),repo(6,"private",{private:true}),
  ];
  const seen=[];
  const data=await build(config,rows,async path=>{seen.push(path);return metadata},date);
  assert.deepEqual(seen,["/repos/thechenyuzhang/new-api/git/trees/main?recursive=1"]);
  assert.equal(data.projects.length,2);
  assert.ok(data.projects[1].links[0].href.endsWith("/AtlasRenamed"));
  const hidden=await build(config,[repo(1,"atlas",{visibility:"private"}),repo(2,"new-api")],api,date);
  assert.deepEqual(hidden.projects.map(p=>p.slug),["new-api"]);
  await assert.rejects(build(config,[repo(2,"new-api")],async()=>{throw Error("limit")}),/limit/);
});

test("a frontend, backend and explicitly linked part update both outputs together without duplicates",async()=>{
  const rows=[repo(1,"atlas"),repo(2,"orbit-backend"),repo(3,"orbit-frontend",{topics:["portfolio-education"]}),
    repo(4,"alternative",{topics:["portfolio-group-atlas"]})];
  const data=await build(config,rows,api,date);
  assert.equal(data.verified,"2025-04");
  const text=render(template,data);
  assert.deepEqual(data.projects.map(p=>[p.slug,p.category,p.links.length]),[["orbit","education",2],["atlas","research",2]]);
  assert.ok(text.startsWith("Profile\n") && text.endsWith("\nStudies"));
  assert.equal(text.match(/^\- \*\*/gm).length,2);
  assert.match(text,/Search all 2 projects/);
  for(const link of data.projects.flatMap(p=>p.links))assert.equal(text.split(link.href+")").length,2);
  assert.equal(render(text,data),text);
  assert.throws(()=>render("missing delimiters",data));
  const refreshed=await build(config,[repo(1,"atlas"),repo(2,"orbit-backend")],api,date);
  assert.doesNotMatch(render(text,refreshed),/orbit-frontend|alternative/);
});

test("the committed snapshot renders the checked-in index with unique canonical destinations",async()=>{
  const load=name=>readFile(new URL("../"+name,import.meta.url),"utf8");
  const data=JSON.parse(await load("catalog.json"));
  const guide=await load("README.md");
  validate(data.projects);
  assert.equal(render(guide,data),guide);
  const card=data.projects[0];
  assert.throws(()=>validate([{...card,links:[{label:"Demo",href:"https://example.org/demo"}]}]));
  assert.throws(()=>validate([card,card]));
  assert.throws(()=>validate([{...card,description:"\n# Extra heading"}]));
});
