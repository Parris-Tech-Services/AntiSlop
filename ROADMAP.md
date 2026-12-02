# AntiSlop roadmap

Foundation: shared deterministic CLI and documented heuristics. No scores are proof of authorship. Never auto-rewrite or gate people based on this tool.

## P0 — correctness and research
- [ ] Recover original ANTISLOP.md, ORIGINALITY.md, Python lint and namegen; audit provenance and licences.
- [ ] Validate with balanced human/AI and edited corpora by genre; blind human evaluations, false positives, uncertainty and language fairness.
- [ ] Add median, per-profile thresholds, stable schema, exact original JSON source locations, Unicode tokenisation and robust Markdown parsing.
- [ ] Fix structural dash masking for all categories, overlapping matches, waiver double subtraction, missing option values, and reporting for short/mirrored/unsupported files. Add regression tests.
- [ ] Version and publish rules; establish baseline tests before tightening gates.

## P1 — reusable checks
- [ ] Executable fiction, research, documentation and general-writing profiles; preserve legitimate terms and evidence caveats.
- [ ] Name checker with project registry, approved canon exemptions, collisions and overused-name watchlists; no automatic renames.
- [ ] Originality review: character motivations, distinct voices, consequential choices, repetition, semantic similarity and human rubric. Do not conflate style with plagiarism.
- [ ] Code quality: AST-based empty implementations, mocked success, TODO/stub paths, duplicate logic, overengineering; distinguish test fixtures. Require runtime evidence, no invented pass.
- [ ] UI quality: accessibility, screenshots at real widths, interaction tests, generic visual patterns; human review rather than automatic aesthetic verdict.
- [ ] Reusable GitHub Action pinned to version, changed-file mode, advisory first, per-project ratchet and machine-readable findings. Pilot on Lantern Road and Campaign Copilot without changing canon or existing gates until approved.

## P2 — product
- [ ] Browser-only paste/upload scanner using same core engine; no upload or retention by default; test desktop/mobile, keyboard and accessibility.
- [ ] Portfolio dashboard with per-repo commit, rule version, coverage, severity, history, links and missing-data states. Never compare different profiles as equivalent.
- [ ] CLI packaging, installation instructions, tagged releases, release checks, documentation and example configurations.
- [ ] Roll out by opt-in to other repos; record each baseline and human-approved exceptions.

## Research expansion — 2 December 2026

See [evidence audit](research/2026-12-02-ai-slop-gap-audit.md) and [non-executable candidate register](research/candidate-vocabulary.json). These supplement rather than replace existing tasks. IDs remain stable; no item below is claimed implemented.

## Integration verification update — 2 December 2026

The local CLI suite passes 20/20 after the Node 26 Skein runner fix. Chromium and Firefox desktop/mobile checks pass locally; WebKit desktop/mobile passed in CI on the prior source revision, while the latest pushed revision is awaiting CI. Action1 inventory is live-read verified (1 organisation, 19 endpoints); ForgeGrid's pinned/authenticated read is live verified (12 workers, 0 online). No worker was started remotely and no distributed job was submitted. AutoPatch loopback is unavailable; Fedora Doctor completed a local quick scan but its 20 MiB private report exceeded the importer's 16 MiB limit; actual Windows Doctor export and physical Mac Doctor evidence are unavailable. See [Control Centre live verification record](docs/CONTROL-CENTRE.md#live-verification-record--2-december-2026) for commands, limitations, and exact remaining gates. Catalogue entries marked `candidate` still require individual provenance, licence, dependency, safety and value review before integration.

| ID | Priority | Deliverable and acceptance evidence |
|---|---|---|
| AS-R01 | P0 | Versioned genre/model corpus with rights manifest, prompt/author-disjoint splits, counts, licences and baseline statistics. |
| AS-R02 | P0 | Replicate lamp/lighter/lamplighter/lantern frequencies by sense and genre; document matched human baseline, ratios, confidence intervals and zero-count uncertainty. |
| AS-R03 | P0 | Evaluate all 61 fiction candidates, 21 scientific focal words and model-specific phrase lists; implement evidence metadata and review-only tiers; no automatic global bans. |
| AS-R04 | P0 | Fix offsets, Unicode morphology, heading-in-code detection, structural dashes, boundary-aware repetition, waiver overlap and denominator; regression fixtures prove each edge case. |
| AS-R05 | P0 | Blind human quality and fairness study; agreement, precision, false positives, revision usefulness, meaning preservation and short-text confidence; no authorship use. |
| AS-R06 | P0 | Separate score axes, applicability, coverage, median/quantiles, confidence and rule version; weight sensitivity; preserve old index comparability. |
| AS-R07 | P1 | Executable context profiles with new entity names, occupations and locations plus canon exceptions; no rename of existing people/characters. |
| AS-R08 | P1 | Syntactic/paragraph rhythm, length adherence, cross-sample opening similarity and dialogue voice; validate by genre with held-out fixtures. |
| AS-R09 | P1 | StoryScope-inspired narrative rubric, semantic premise/quest/ending recurrence and cross-repo diversity reports; human reviews false matches. |
| AS-R10 | P1 | Source/claim integrity, relevance, internal contradiction and actionable-deliverable checks; verified citations and calculation fixtures. |
| AS-R11 | P1 | Real software checks: dependencies, API existence, negative/integration/mutation tests, mock/stub detection and live journey verification; no auto-install of generated packages. |
| AS-R12 | P1 | Compare prompt constraints, multiple drafts, phrase suppression and independent editing against blind quality rubric; check Paech et al. licence and results before reuse. |
| AS-R13 | P2 | UI and media diversity research with actual screenshot/user-flow/accessibility fixtures, visual/audio quality and provenance; not a ban on a visual style. |
| AS-R14 | P2 | Periodic benchmark refresh across model releases and genres; holdout drift, changelog, source licensing, advisory opt-in CI; no automated external uploads. |
