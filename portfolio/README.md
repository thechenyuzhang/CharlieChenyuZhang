# Updating the portfolio

The [project guide](../README.md#projects) and [website](https://www.chenyuzhang.com/#projects) share one list. The [workflow](../.github/workflows/sync-portfolio.yml) checks public GitHub metadata at 02:17, 08:17, 14:17 and 20:17 UTC. GitHub can delay scheduled jobs. To check an edit sooner, run **Sync portfolio** on `main` from the [Actions tab](https://github.com/thechenyuzhang/CharlieChenyuZhang/actions/workflows/sync-portfolio.yml).

## Adding a project

Publish a repository on the account that owns this guide. Give it a descriptive name and a short, plain-text GitHub description. New forks, archived repositories, private projects and placeholder repositories stay out of discovery. A source file, report, notebook or substantial README can qualify. The scanner checks Git tree metadata, ignores licensing and configuration placeholders and uses 1,200 bytes as the cutoff for a README on its own. That cutoff is a heuristic in [sync.mjs](sync.mjs).

The first pass uses topics, names, descriptions and language. An exact shared base with a component suffix such as `orbit-frontend` and `orbit-api` can produce one project with two links. Similar subject matter alone does not combine projects. Use GitHub topics to correct ambiguous cases.

| Topic | Effect |
| --- | --- |
| `portfolio-group-orbit` | Group differently named repositories under the slug `orbit`. Use an existing slug to attach a new component to a curated card. |
| `portfolio-research`, `portfolio-agents`, `portfolio-education` | Choose Research, AI & Agents or Education for a discovered project. |
| `portfolio-products`, `portfolio-creative`, `portfolio-engineering` | Choose Products, Creative Computing or Engineering. |
| `portfolio-archive` | Show a discovered project under earlier work. |
| `portfolio-hide` | Omit this repository from the next published list. |

Choose one group and one category per project. Give all related parts the same group topic when their names differ. Topics change the index only. Set repository visibility in GitHub if the underlying material needs access controls.

## Editing curated work

Edit [curated.json](curated.json) to preserve a specific title, date, description, category or set of links. A curated project keeps its editorial category and archive setting. The numeric repository ID follows a rename. The repository name is a reading aid. Existing curated contributions to forked projects remain eligible. The exclusion list uses numeric IDs so hidden placeholders stay hidden across renames.

The workflow only writes [catalog.json](../catalog.json) and the section between the project markers in [README.md](../README.md). The `verified` field records the UTC month of the latest successful inventory check. Within a month an unchanged list produces no commit. The guide's introduction, case-study questions and reference links are maintained by hand. Keep case reference definitions outside the generated section.

Opening the website loads the published JSON. GitHub may cache it briefly. The website keeps its bundled catalog when that request fails. Adding a project does not start a website deployment.

## Verification

Run these commands with Node.js 22 or later from the repository root. The tests use local fixtures, and the sync command reads public GitHub metadata. It writes the two outputs locally without pushing.

```sh
node --test portfolio/*.test.mjs
node portfolio/sync.mjs
git diff -- README.md catalog.json
```

If GitHub returns an error, a partial listing or an unexpectedly small inventory, inspect the workflow log and the public account before publishing. The workflow never force pushes. A conflicting edit stays intact for the next scheduled check.
