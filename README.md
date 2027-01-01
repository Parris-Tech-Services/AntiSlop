# AntiSlop

Shared quality tooling for writing, fiction, research, documentation, software and interfaces. Scores are editorial signals, not AI-authorship probabilities. The goal is better work, not fewer em dashes.

## Start here

Requires Node.js 22+; no dependencies.

```sh
npm test
npm run slop -- path/to/writing
npm run slop -- path/to/writing --json
npm run slop -- path/to/writing --check --max-score 15
npm run slop -- path/to/writing --boilerplate
npm run slop -- path/to/writing --patterns custom-patterns.json --allow custom-waivers.json
```

Input: Markdown, plain text and JSON. Minimum 120 words by default; use --min-words for short excerpts (scores are noisy). Explicit targets are required. No eligible documents exits 2. A failing gate exits 1. Reports include matched patterns, source locations where available, scores and visible waivers. JSON locations for arbitrary JSON are formatted rather than original source lines; NPC dossier paths are best-effort.

| Score | Interpretation |
|---|---|
| 0–5 | Target |
| >5–15 | Review |
| >15 | Revise |

The index is weighted hits per 1,000 words, not a bounded percentage. Review the flagged text; preserve genuine technical vocabulary, evidence qualifiers, quotations, names and deliberate stylistic choices.

- [Methodology](docs/METHODOLOGY.md)
- [Provenance and earlier evidence](docs/PROVENANCE.md)
- [Lantern Road profile reference](profiles/lantern-road.json)
- [Roadmap and acceptance criteria](ROADMAP.md)
- [December 2026 research and gap audit](research/2026-12-02-ai-slop-gap-audit.md)
- [Research-only candidate vocabulary](research/candidate-vocabulary.json)

## Status

The CLI, local Control Centre, four built-in or vendored engines, typed report imports, and opt-in local provider reads are implemented. Research validation, several catalogue integrations, semantic originality, and cross-platform live diagnostics remain in progress. Scores are editorial signals, not authorship detection.

## Control Centre

Run `npm run --silent suite -- catalogue` or `npm run --silent suite -- scan path/to/trusted-file.md`. Open [local dashboard](dashboard/index.html) from your checkout and load a JSON report. [Integration guide, safety boundaries and status](docs/CONTROL-CENTRE.md) records live checks and remaining gates.

### Run the interactive Control Centre

With Node 22.15+ and Python 3 installed, run `npm run dashboard`, then open http://127.0.0.1:8787 on that same machine. Run `npm run --silent suite -- scan path/to/trusted-draft.md` for four built-in/vendored engines; optional Defluff requires a separate trusted install. The dashboard can read local diagnostics and AutoPatch, and display imported ForgeGrid reports. It never grants patch authority.


## Canonical ownership decision — 2 December 2026

The owner approved consolidation into existing systems. [DadLAN Control Centre](https://github.com/Parris-Tech-Services/DadlanControlCentre) owns fleet operations and the consolidated /systems view. AntiSlop owns quality scoring, research and its scan CLI. The existing doctor, AutoPatch and ForgeGrid CLI/report functions remain backwards-compatible producers for DadLAN; do not create another remote-management dashboard here. The local AntiSlop dashboard remains a compatibility viewer, not a canonical fleet control plane. [DadLAN receipt collector and setup](https://github.com/Parris-Tech-Services/DadlanControlCentre/blob/main/docs/ARCHITECTURE.md#explicit-receipt-collector-preferred-to-manual-redirection). ForgeGrid owns scheduling, AutoPatch owns patch approvals; no automatic repairs or service startup. JoshMemory owns existing portfolio records, and JoshHub owns personal navigation. Do not delete working compatibility routes before migration is verified on the actual workstation.

## Cross-repository advisory workflow

The reusable workflow `.github/workflows/advisory.yml` runs a pinned shared Slop Index against explicitly selected project prose, with optional existing local rules and waivers. It emits aggregate counts, scores, commit and rule hashes only; no raw text or findings, no rewriting, no score gate, no secret inheritance. It fails on missing coverage or execution errors. Keep project-local quality gates until a deliberate, tested migration. Use a pinned workflow commit, manual or narrowly scoped triggers, and compare only like-for-like rule versions. See [Campaign Copilot](https://github.com/Parris-Tech-Services/campaign-copilot) for the pilot.

## Mac Doctor (inventory #97)

Existing read-only producer for DadLAN /systems; no separate repository, remote upload or automatic repair. Requires Node 22.15+ for the suite. Run on macOS, not Linux:

```sh
node tools/suite.mjs doctor
node tools/suite.mjs doctor --full
```

The quick scan checks memory pressure, swap, VM counters, boot and physical disks, disk activity, thermal notifications and top processes. Full explicitly adds optional MIT [mdoctor](https://github.com/luongnv89/mdoctor) (`check --json` only) and GPL [smartmontools](https://www.smartmontools.org/) (`--scan`, `-a -j` only); install them separately from upstream. SMART may be unavailable on USB bridges or without privileges; missing is not healthy. Stats ([MIT](https://github.com/exelban/stats)) is an optional independent local menu-bar viewer; no remote account is required. No external code is vendored.

Keep raw JSON private. To feed DadLAN, use its existing `tools/collect-report.mjs mac-doctor` with the configured private report directory. It invokes the quick scan and preserves the existing schema. Full reports are for explicit local review, not scheduled polling. The dashboard exposes receipt counts, not a full health verdict. Physical Intel iMac acceptance, historical comparisons and service-specific health are outstanding.
