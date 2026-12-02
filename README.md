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

First CLI foundation. General prose, pattern overrides, opt-in waivers, repeated phrases, corpus boilerplate and threshold checks are implemented. The name checker, semantic originality, code/UI quality, portfolio dashboard, browser app and cross-repo rollout are planned, not implemented. No external service or text upload is needed to run the CLI.

## Control Centre

Run `npm run --silent suite -- catalogue` or `npm run --silent suite -- scan path/to/trusted-file.md`. Open [local dashboard](dashboard/index.html) from your checkout and load a JSON report. [Integration guide, safety boundaries and status](docs/CONTROL-CENTRE.md). The original Slop Index remains unchanged; two pinned open-source engines are now available. ForgeGrid and AutoPatch are handoffs, not live connected services.

### Run the interactive Control Centre

With Node 22.15+ and Python 3 installed, run `npm run dashboard`, then open http://127.0.0.1:8787 on that same machine. Run `npm run --silent suite -- scan path/to/trusted-draft.md` for four built-in/vendored engines; optional Defluff requires a separate trusted install. The dashboard can read local diagnostics and AutoPatch, and display imported ForgeGrid reports. It never grants patch authority.
